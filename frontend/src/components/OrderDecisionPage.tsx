import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { decideOrder, getOrders, Order } from "../services/api";

export default function OrderDecisionPage() {
  const navigate = useNavigate();
  const { orderId } = useParams();

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [order, setOrder] = React.useState<Order | null>(null);

  const [action, setAction] = React.useState<"accept" | "decline">("accept");
  const [decidedDate, setDecidedDate] = React.useState<string>("");
  const [sellerMessage, setSellerMessage] = React.useState<string>("");

  const [submitting, setSubmitting] = React.useState(false);

  // ★追加：今見てる人が「seller で見つかったか」を覚える（出品者だけ操作できるようにする）
  const [isSellerView, setIsSellerView] = React.useState(false);

  const fetchOrder = React.useCallback(async () => {
    if (!orderId) return;

    const idNum = Number(orderId);
    if (Number.isNaN(idNum)) {
      setError("orderId が不正です");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // ==============================
      // ★変更：まず seller（自分の商品に来た注文）で探す
      // ==============================
      const sellerList = await getOrders({ role: "seller" });
      let found = sellerList.find((o) => o.id === idNum);

      if (found) {
        setIsSellerView(true);
      } else {
        // ==============================
        // ★追加：seller で見つからなければ buyer（自分が買った注文）でも探す
        // ==============================
        const buyerList = await getOrders({ role: "buyer" });
        found = buyerList.find((o) => o.id === idNum);

        if (found) {
          setIsSellerView(false);
        }
      }

      if (!found) {
        setError("注文が見つかりません");
        setOrder(null);
        return;
      }

      setOrder(found);

      // 初期選択：候補日の先頭を選んでおく（出品者画面用）
      const first = (found.pickup_dates || [])[0] || "";
      setDecidedDate(first);

      // ★追加：既に確定済みなら、表示用メッセージも入れておく
      setSellerMessage(found.seller_message || "");
    } catch (e: any) {
      setError(e?.message || "注文の取得に失敗しました");
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  React.useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const canSubmit = React.useMemo(() => {
    // ★変更：出品者じゃないなら送信不可
    if (!isSellerView) return false;

    if (!order) return false;
    if (order.status !== "pending") return false;

    if (action === "accept") {
      if (!decidedDate) return false;
      if (!(order.pickup_dates || []).includes(decidedDate)) return false;
    }
    return true;
  }, [order, action, decidedDate, isSellerView]);

  const onSubmit = async () => {
    if (!order) return;

    // ★追加：購入者がこの画面を開いても「承認/拒否」はできない
    if (!isSellerView) {
      alert("出品者のみ操作できます");
      return;
    }

    if (order.status !== "pending") {
      alert("この取引はすでに確定しています");
      return;
    }

    try {
      setSubmitting(true);

      const payload =
        action === "accept"
          ? {
              action: "accept" as const,
              decided_date: decidedDate,
              seller_message: sellerMessage,
            }
          : { action: "decline" as const, seller_message: sellerMessage };

      const updated = await decideOrder(order.id, payload);
      setOrder(updated);

      alert(action === "accept" ? "承認しました" : "拒否しました");

      // ★変更：通知に戻す
      navigate("/notifications");
    } catch (e: any) {
      alert(e?.message || "送信に失敗しました");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 16 }}>読み込み中…</div>;
  }

  if (error) {
    return (
      <div style={{ padding: 16 }}>
        <h2>取引の承認/拒否</h2>
        <div style={{ marginTop: 8, color: "crimson" }}>{error}</div>
        <button
          style={{ marginTop: 12 }}
          onClick={() => navigate("/notifications")}
        >
          戻る
        </button>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ padding: 16 }}>
        <h2>取引の承認/拒否</h2>
        <div style={{ marginTop: 8 }}>注文がありません</div>
        <button
          style={{ marginTop: 12 }}
          onClick={() => navigate("/notifications")}
        >
          戻る
        </button>
      </div>
    );
  }

  const isPending = order.status === "pending";

  // ★追加：購入者向けの表示文言（承認/拒否/待ち）
  const buyerStatusText =
    order.status === "accepted"
      ? "取引が承認されました"
      : order.status === "rejected"
      ? "取引が拒否されました"
      : "出品者の返事待ちです";

  const statusLabel =
    order.status === "pending"
      ? isSellerView
        ? "購入者の返事待ち"
        : "出品者の返事待ち"
      : order.status === "accepted"
      ? "取引成立"
      : order.status === "rejected"
      ? "取引不成立"
      : "";

  // ★状態色（任意）
  const statusColor =
    order.status === "accepted"
      ? "green"
      : order.status === "rejected"
      ? "crimson"
      : "#555";
  return (
    <div style={{ padding: 16, maxWidth: 720 }}>
      <h2>取引の承認/拒否</h2>

      <div style={{ marginTop: 8 }}>
        <div>注文ID: {order.id}</div>

        {/* ★変更：商品名を必ず表示 */}
        <div>商品: {order.product_name || `#${order.product_id}`}</div>

        <div>
          購入者:{" "}
          {order.buyer_displayName
            ? `${order.buyer_displayName}（${order.buyer_studentId}）`
            : order.buyer_studentId}
        </div>

        {/* ★追加：出品者も表示 */}
        <div>
          出品者:{" "}
          {order.seller_displayName
            ? `${order.seller_displayName}（${order.seller_studentId}）`
            : order.seller_studentId}
        </div>

        {/* ★変更：状態は日本語ラベルにする */}
        <div>
          状態: <strong style={{ color: statusColor }}>{statusLabel}</strong>
        </div>
      </div>

      <hr style={{ margin: "16px 0" }} />

      {/* ==============================
          ★購入者として開いた場合は「結果表示」だけ
         ============================== */}
      {!isSellerView && (
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>
            {buyerStatusText}
          </div>

          {order.status === "accepted" && (
            <div style={{ marginTop: 6 }}>確定日: {order.decided_date || "-"}</div>
          )}

          {order.seller_message && (
            <div style={{ marginTop: 6 }}>メッセージ: {order.seller_message}</div>
          )}

          <button
            style={{ marginTop: 14 }}
            onClick={() => navigate("/notifications")}
          >
            通知へ戻る
          </button>
        </div>
      )}

      {/* ==============================
          出品者として開いた場合だけ、承認/拒否の操作UIを出す
         ============================== */}
      {isSellerView && (
        <>
          {!isPending && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700 }}>
                {order.status === "accepted"
                  ? "取引が承認されました"
                  : "取引が拒否されました"}
              </div>

              {order.status === "accepted" && (
                <div style={{ marginTop: 6 }}>
                  確定日: {order.decided_date || "-"} / メッセージ:{" "}
                  {order.seller_message || "-"}
                </div>
              )}

              {order.status === "rejected" && (
                <div style={{ marginTop: 6 }}>
                  メッセージ: {order.seller_message || "-"}
                </div>
              )}
            </div>
          )}

          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <label>
              <input
                type="radio"
                name="action"
                value="accept"
                checked={action === "accept"}
                onChange={() => setAction("accept")}
                disabled={!isPending}
              />
              承認
            </label>

            <label>
              <input
                type="radio"
                name="action"
                value="decline"
                checked={action === "decline"}
                onChange={() => setAction("decline")}
                disabled={!isPending}
              />
              拒否
            </label>
          </div>

          {action === "accept" && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ marginBottom: 6 }}>
                候補日の中から確定日を選んでください
              </div>
              <select
                value={decidedDate}
                onChange={(e) => setDecidedDate(e.target.value)}
                disabled={!isPending}
                style={{ padding: 8, width: "100%" }}
              >
                {(order.pickup_dates || []).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {(order.pickup_dates || []).length === 0 && (
                <div style={{ marginTop: 6, color: "crimson" }}>
                  候補日がありません
                </div>
              )}
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <div style={{ marginBottom: 6 }}>購入者へのメッセージ（任意）</div>
            <input
              type="text"
              value={sellerMessage}
              onChange={(e) => setSellerMessage(e.target.value)}
              disabled={!isPending}
              placeholder="例：当日は入口で声かけてください"
              style={{ padding: 8, width: "100%" }}
            />
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => navigate("/notifications")} disabled={submitting}>
              戻る
            </button>

            <button onClick={onSubmit} disabled={!canSubmit || submitting}>
              {submitting
                ? "送信中…"
                : action === "accept"
                ? "承認して確定"
                : "拒否する"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}