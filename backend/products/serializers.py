from rest_framework import serializers
from datetime import date

from .models import Product, Favorite, Order, Notification, Inquiry


class ProductSerializer(serializers.ModelSerializer):
    owner_studentId = serializers.CharField(source="owner.username", read_only=True)
    owner_displayName = serializers.CharField(source="owner.first_name", read_only=True)

    is_favorite = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "owner",
            "owner_studentId",
            "owner_displayName",
            "name",
            "price",
            "description",
            "image",
            "created_at",
            "category",
            "code_file",
            "is_favorite",
        ]
        read_only_fields = ["owner", "created_at"]

    def get_is_favorite(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return Favorite.objects.filter(user=request.user, product=obj).exists()

    def validate(self, data):
        category = data.get("category") or getattr(self.instance, "category", "goods")
        code_file = data.get("code_file") or getattr(self.instance, "code_file", None)
        if category == "code" and not code_file:
            raise serializers.ValidationError({"code_file": "コード商品は zip ファイルが必須です"})
        return data


class OrderSerializer(serializers.ModelSerializer):
    buyer_studentId = serializers.CharField(source="buyer.username", read_only=True)
    buyer_displayName = serializers.CharField(source="buyer.first_name", read_only=True)

    product_id = serializers.IntegerField(source="product.id", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)

    seller_studentId = serializers.CharField(source="product.owner.username", read_only=True)
    seller_displayName = serializers.CharField(source="product.owner.first_name", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "buyer",
            "buyer_studentId",
            "buyer_displayName",
            "product",
            "product_id",
            "product_name",
            "seller_studentId",
            "seller_displayName",
            "pickup_dates",
            "status",
            "decided_date",
            "seller_message",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "buyer",
            "product",
            "created_at",
            "updated_at",
            "status",
            "decided_date",
            "seller_message",
        ]


class OrderCreateSerializer(serializers.Serializer):
    dates = serializers.ListField(
        child=serializers.DateField(),
        allow_empty=False,
        help_text="受け取り希望日（YYYY-MM-DD）を複数",
    )

    def validate_dates(self, value):
        today = date.today()
        for d in value:
            if d < today:
                raise serializers.ValidationError("過去の日付は選べません")

        uniq = sorted({d.isoformat() for d in value})
        if len(uniq) > 30:
            raise serializers.ValidationError("日付は最大30件まで選択できます")
        return uniq


class OrderDecisionSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=["accept", "decline"])
    decided_date = serializers.DateField(required=False, allow_null=True)
    seller_message = serializers.CharField(required=False, allow_blank=True, max_length=200)

    def validate(self, data):
        action = data.get("action")
        decided_date = data.get("decided_date")

        order = self.context.get("order")
        if order is None:
            return data

        if action == "accept":
            if not decided_date:
                raise serializers.ValidationError({"decided_date": "承認するなら確定日が必要です"})

            allow = set(order.pickup_dates or [])
            if decided_date.isoformat() not in allow:
                raise serializers.ValidationError({"decided_date": "候補日に無い日付は承認できません"})

            if decided_date < date.today():
                raise serializers.ValidationError({"decided_date": "過去の日付は確定できません"})

        if action == "decline":
            data["decided_date"] = None

        return data


class NotificationSerializer(serializers.ModelSerializer):
    # ===== ここからが「候補日を出す」ための追加 =====

    # order の基本
    order_id = serializers.IntegerField(source="order.id", read_only=True, allow_null=True)

    # 商品情報（表示用）
    product_id = serializers.IntegerField(source="order.product.id", read_only=True, allow_null=True)
    product_name = serializers.CharField(source="order.product.name", read_only=True, allow_null=True)

    # 購入者情報（出品者が見る用）
    buyer_studentId = serializers.CharField(source="order.buyer.username", read_only=True, allow_null=True)
    buyer_displayName = serializers.CharField(source="order.buyer.first_name", read_only=True, allow_null=True)

    # ★重要：候補日（フロントのselectに使う）
    pickup_dates = serializers.ListField(source="order.pickup_dates", read_only=True)

    # いまの注文状態も一緒に返す（承認済みならボタン出さない等に使える）
    order_status = serializers.CharField(source="order.status", read_only=True, allow_null=True)
    decided_date = serializers.DateField(source="order.decided_date", read_only=True, allow_null=True)

    # ===== ここまで追加 =====

    class Meta:
        model = Notification
        fields = [
            "id",
            "user",
            "order",
            "order_id",
            "type",
            "message",
            "is_read",
            "created_at",

            # ★追加したやつ
            "product_id",
            "product_name",
            "buyer_studentId",
            "buyer_displayName",
            "pickup_dates",
            "order_status",
            "decided_date",
        ]
        read_only_fields = ["id", "user", "created_at"]


# ==============================
# ★ お問い合わせ
# ==============================
class InquirySerializer(serializers.ModelSerializer):
    user_studentId = serializers.CharField(source="user.username", read_only=True)
    user_displayName = serializers.CharField(source="user.first_name", read_only=True)

    class Meta:
        model = Inquiry
        fields = [
            "id",
            "user",
            "user_studentId",
            "user_displayName",
            "category",
            "name",
            "email",
            "message",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "user", "status", "created_at"]