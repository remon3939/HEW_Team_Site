import React from "react";
import "./NotificationPage.css";
import { getNotifications, readNotification, Notification } from "../services/api";
import { useNavigate } from "react-router-dom";

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();

  const [items, setItems] = React.useState<Notification[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchList = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await getNotifications();
      setItems(list);
    } catch (e: any) {
      setError(e?.message || "通知の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchList();
  }, [fetchList]);

  const markAsRead = async (n: Notification) => {
    if (!n || n.is_read) return;
    try {
      await readNotification(n.id);
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
    } catch {
      // 既読失敗は画面崩したくないので無言
    }
  };

  const handleClick = async (n: Notification) => {
    await markAsRead(n);

    // 注文に紐づく通知は「出品者の返事ページ」に飛ばす
    // （buyer側の通知でも飛べるけど、そこで403になる可能性はある）
    if (n.order_id) {
      navigate(`/orders/${n.order_id}/decision`);
      return;
    }
  };

  const labelOf = (type: Notification["type"]) => {
    if (type === "order_request") return "購入希望";
    if (type === "order_accepted") return "成立";
    if (type === "order_rejected") return "不成立";
    return "通知";
  };

  return (
    <div className="notification-page">
      <div className="notification-header">
        <h2>通知</h2>
        <button className="notification-reload" onClick={fetchList} disabled={loading}>
          更新
        </button>
      </div>

      {loading && <div className="notification-state">読み込み中...</div>}
      {!loading && error && <div className="notification-state error">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="notification-state">通知はありません</div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="notification-list">
          {items.map((n) => (
            <div
              key={n.id}
              className={`notification-item ${n.is_read ? "read" : "unread"}`}
              onClick={() => handleClick(n)}
              role="button"
              tabIndex={0}
            >
              <div className="notification-top">
                <span className="notification-badge">{labelOf(n.type)}</span>
                <span className="notification-time">
                  {new Date(n.created_at).toLocaleString()}
                </span>
              </div>

              <div className="notification-message">{n.message}</div>

              {(n.product_name || n.product_id) && (
                <div className="notification-sub">
                  商品: {n.product_name ?? `#${n.product_id}`}
                </div>
              )}

              {n.order_id && <div className="notification-sub">注文ID: {n.order_id}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;