from django.db import models
from django.utils import timezone
from django.conf import settings


class Product(models.Model):
    # === 既存 ===
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="products",
        null=True,
        blank=True,
        verbose_name="出品者",
    )

    name = models.CharField(max_length=200, verbose_name="商品名")
    price = models.IntegerField(verbose_name="価格")
    description = models.TextField(verbose_name="商品説明", blank=True)
    image = models.ImageField(
        upload_to="products/",
        verbose_name="商品画像",
        blank=True,
        null=True,
    )

    # === 追加ここから（カテゴリ） ===
    CATEGORY_CHOICES = [
        ("goods", "雑貨"),
        ("code", "コード"),
    ]
    category = models.CharField(
        max_length=10,
        choices=CATEGORY_CHOICES,
        default="goods",
        verbose_name="カテゴリ",
    )


    code_file = models.FileField(
        upload_to="codes/",
        blank=True,
        null=True,
        verbose_name="コード(zip)",
    )

    is_sold = models.BooleanField(default=False, verbose_name="売れた")

    created_at = models.DateTimeField(default=timezone.now, verbose_name="作成日時")

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


# ==============================
# ★ 追加: お気に入り
# ==============================
class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
        verbose_name="ユーザー",
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="favorited_by",
        verbose_name="商品",
    )
    created_at = models.DateTimeField(default=timezone.now, verbose_name="作成日時")

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "product"],
                name="unique_favorite_user_product",
            )
        ]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user_id} -> {self.product_id}"


# ==============================
# ★ 追加: 注文（受け取り希望日を保存）
# ==============================
class Order(models.Model):
    buyer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="orders",
        verbose_name="購入者",
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="orders",
        verbose_name="商品",
    )

    pickup_dates = models.JSONField(default=list, blank=True, verbose_name="受け取り希望日")

    # === 追加ここから（取引ステータス） ===
    STATUS_CHOICES = [
        ("pending", "返事待ち"),
        ("accepted", "成立"),
        ("rejected", "不成立"),
    ]
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="pending",
        verbose_name="状態",
    )

    decided_date = models.DateField(
        null=True,
        blank=True,
        verbose_name="確定日",
    )

    seller_message = models.CharField(
        max_length=200,
        blank=True,
        default="",
        verbose_name="出品者メッセージ",
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name="更新日時",
    )
    # === 追加ここまで ===

    created_at = models.DateTimeField(default=timezone.now, verbose_name="作成日時")

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["buyer", "product"],
                name="unique_order_buyer_product",
            )
        ]
        ordering = ["-created_at"]

    def __str__(self):
        return f"order#{self.id} buyer={self.buyer_id} product={self.product_id}"


# ==============================
# ★★ 追加: 通知（Orderに紐付ける）
# ==============================
class Notification(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
        verbose_name="通知先ユーザー",
    )

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="notifications",
        null=True,
        blank=True,
        verbose_name="注文",
    )

    TYPE_CHOICES = [
        ("order_request", "購入希望が届いた"),
        ("order_accepted", "取引成立"),
        ("order_rejected", "取引不成立"),
    ]
    type = models.CharField(
        max_length=30,
        choices=TYPE_CHOICES,
        verbose_name="種類",
    )

    message = models.TextField(verbose_name="本文")
    is_read = models.BooleanField(default=False, verbose_name="既読")
    created_at = models.DateTimeField(default=timezone.now, verbose_name="作成日時")

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"notif#{self.id} to={self.user_id} type={self.type} order={self.order_id}"


# ==============================
# ★★ 追加: お問い合わせ
# ==============================
class Inquiry(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="inquiries",
        verbose_name="送信ユーザー",
    )

    CATEGORY_CHOICES = [
        ("general", "一般"),
        ("trouble", "不具合"),
        ("trade", "取引について"),
    ]

    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default="general",
        verbose_name="種別",
    )

    # ログイン前提だが、念のため自由記入も残す
    name = models.CharField(max_length=100, blank=True, verbose_name="お名前")
    email = models.EmailField(blank=True, verbose_name="メール")
    message = models.TextField(verbose_name="内容")

    STATUS_CHOICES = [
        ("new", "未対応"),
        ("working", "対応中"),
        ("done", "完了"),
    ]
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="new",
        verbose_name="状態",
    )

    created_at = models.DateTimeField(default=timezone.now, verbose_name="作成日時")

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        who = self.email or (self.user.username if self.user_id else "unknown")
        return f"inquiry#{self.id} {who} ({self.category})"