from rest_framework import generics, viewsets
from .models import Product, Order, Inquiry  # 既存
from .serializers import (
    ProductSerializer,
    OrderSerializer,
    OrderCreateSerializer,
    OrderDecisionSerializer,      # === 追加 ===
    NotificationSerializer,       # === 追加 ===
    InquirySerializer,            # === 追加 ===
)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from django.contrib.auth import authenticate, login
from django.contrib.auth import logout
from django.contrib.auth.models import User

from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

# === （商品APIの権限制御：メソッド別に切り替える） ===
from rest_framework.permissions import AllowAny, IsAuthenticated, BasePermission, SAFE_METHODS

# === （csrf token 発行に必要） ===
from django.middleware.csrf import get_token

# === 追加ここから（download APIに必要） ===
from rest_framework.decorators import action
from django.http import FileResponse
import os
# === 追加ここまで ===

# === 追加ここから（お気に入り用） ===
from django.shortcuts import get_object_or_404
from .models import Favorite  # 既存
# === 追加ここまで ===

from .models import Notification  # === 追加 ===


# ==============================
# 商品系
# ==============================
class ProductListAPIView(generics.ListAPIView):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer


class IsOwnerOrReadOnly(BasePermission):
    """
    SAFE_METHODS(GET/HEAD/OPTIONS) は誰でもOK
    PUT/PATCH/DELETE は owner(出品者)だけOK
    """
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return request.user.is_authenticated and obj.owner_id == request.user.id


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.all().order_by("-created_at")
        qs = qs.filter(is_sold=False)
        category = self.request.query_params.get("category")
        if category in ["goods", "code"]:
            qs = qs.filter(category=category)

                    # === 追加ここから：出品者で絞り込み ===
        owner_studentId = (self.request.query_params.get("owner_studentId") or "").strip()
        if owner_studentId:
            qs = qs.filter(owner__username=owner_studentId)
        # === 追加ここまで ===

        # （もし “売れたフラグ” を入れたなら、ここで除外する）
        # 例：qs = qs.filter(is_sold=False)

        return qs

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]

        if self.request.method == "POST":
            return [IsAuthenticated()]

        return [IsAuthenticated(), IsOwnerOrReadOnly()]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["get"], permission_classes=[IsAuthenticated], url_path="download")
    def download(self, request, pk=None):
        product = self.get_object()

        if getattr(product, "category", None) != "code":
            return Response(
                {"ok": False, "error": "この商品はダウンロード対象ではありません"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        code_file = getattr(product, "code_file", None)
        if not code_file:
            return Response(
                {"ok": False, "error": "ファイルが登録されていません"},
                status=status.HTTP_404_NOT_FOUND,
            )

        file_path = getattr(code_file, "path", "")
        if not file_path or not os.path.exists(file_path):
            return Response(
                {"ok": False, "error": "ファイルが見つかりません"},
                status=status.HTTP_404_NOT_FOUND,
            )

        filename = os.path.basename(file_path)
        resp = FileResponse(open(file_path, "rb"), as_attachment=True, filename=filename)
        return resp

    # === 変更ここから（受け取り希望日を保存：ログイン必須） ===
    # URL: /api/products/{id}/pickup-dates/
    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated], url_path="pickup-dates")
    def pickup_dates(self, request, pk=None):
        product = self.get_object()

        # 出品者は自分の商品を注文できない
        if request.user.is_authenticated and product.owner_id == request.user.id:
            return Response(
                {"ok": False, "error": "自分の商品は注文できません"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        ser = OrderCreateSerializer(data=request.data)
        if not ser.is_valid():
            return Response(
                {"ok": False, "errors": ser.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        dates = ser.validated_data["dates"]

        order, created = Order.objects.get_or_create(
            buyer=request.user,
            product=product,
            defaults={
                "pickup_dates": dates,
                # === 追加 ===（Order拡張前提）
                "status": "pending",
                "decided_date": None,
                "seller_message": "",
            },
        )
        if not created:
            order.pickup_dates = dates
            # === 追加 ===（再送時は pending に戻す方が自然）
            order.status = "pending"
            order.decided_date = None
            order.seller_message = ""
            order.save(update_fields=["pickup_dates", "status", "decided_date", "seller_message", "updated_at"])

        # === 追加：出品者へ通知（購入希望が届いた） ===
        if product.owner_id:
            buyer_name = request.user.first_name or request.user.username
            product_name = product.name
            Notification.objects.create(
                user=product.owner,
                order=order,
                type="order_request",
                message=f"購入者（{buyer_name}）から「{product_name}」の受け取り希望が届きました。",
            )

        out = OrderSerializer(order, context={"request": request})
        return Response(
            {"ok": True, "created": created, "order": out.data},
            status=status.HTTP_200_OK,
        )
    # === 変更ここまで ===


# ==============================
# ★★★ 追加：注文一覧API（購入者/出品者 共通）
# ==============================
class OrdersListAPIView(generics.ListAPIView):
    """
    GET /api/orders/?role=buyer|seller&status=pending|accepted|rejected&product_id=123

    role:
      buyer  -> 自分が購入者の注文
      seller -> 自分が出品者の注文（自分の商品に来た注文）
      省略時は buyer 扱い
    """
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        role = (self.request.query_params.get("role") or "buyer").strip()
        status_q = (self.request.query_params.get("status") or "").strip()
        product_id = (self.request.query_params.get("product_id") or "").strip()

        if role == "seller":
            qs = Order.objects.filter(product__owner=user).select_related("product", "buyer", "product__owner")
        else:
            qs = Order.objects.filter(buyer=user).select_related("product", "buyer", "product__owner")

        if status_q in ["pending", "accepted", "rejected"]:
            qs = qs.filter(status=status_q)

        if product_id.isdigit():
            qs = qs.filter(product_id=int(product_id))

        return qs.order_by("-updated_at", "-created_at")
# ==============================
# ★★★ 追加ここまで
# ==============================


# ==============================
# ★ 出品者が返事する（承認/拒否）
# ==============================
class OrderDecisionAPIView(APIView):
    """
    POST /api/orders/{order_id}/decision/
    出品者だけが、取引を承認/拒否できる
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, order_id: int):
        order = get_object_or_404(Order, id=order_id)

        # 出品者チェック
        seller_id = getattr(order.product, "owner_id", None)
        if seller_id != request.user.id:
            return Response(
                {"ok": False, "error": "出品者のみ操作できます"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # すでに確定済みなら止める（運用次第でOK）
        if getattr(order, "status", None) in ["accepted", "rejected"]:
            return Response(
                {"ok": False, "error": "この取引は既に確定しています"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        ser = OrderDecisionSerializer(data=request.data, context={"order": order})
        if not ser.is_valid():
            return Response({"ok": False, "errors": ser.errors}, status=status.HTTP_400_BAD_REQUEST)

        action = ser.validated_data["action"]
        decided_date = ser.validated_data.get("decided_date")
        seller_message = ser.validated_data.get("seller_message", "")

        if action == "accept":
            order.status = "accepted"
            order.decided_date = decided_date
            order.seller_message = seller_message
            order.product.is_sold = True
            order.product.save(update_fields=["is_sold"])
        else:
            order.status = "rejected"
            order.decided_date = None
            order.seller_message = seller_message

        order.save(update_fields=["status", "decided_date", "seller_message", "updated_at"])

        # === 通知：購入者へ（成立/不成立） ===
        buyer = order.buyer
        product_name = order.product.name
        seller_name = request.user.first_name or request.user.username

        if order.status == "accepted":
            msg = f"「{product_name}」の取引が成立しました。出品者（{seller_name}）が {order.decided_date} を承認しました。"
            n_type = "order_accepted"
        else:
            msg = f"「{product_name}」の取引は成立しませんでした。出品者（{seller_name}）が拒否しました。"
            n_type = "order_rejected"

        # 任意：出品者コメントがあれば追記
        if seller_message:
            msg += f" メッセージ: {seller_message}"

        Notification.objects.create(
            user=buyer,
            order=order,
            type=n_type,
            message=msg,
        )

        out = OrderSerializer(order, context={"request": request})
        return Response({"ok": True, "order": out.data}, status=status.HTTP_200_OK)


# ==============================
# ★ 通知
# ==============================
class NotificationListAPIView(generics.ListAPIView):
    """
    GET /api/notifications/
    ログイン中ユーザーの通知一覧
    """
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by("-created_at")


class NotificationReadAPIView(APIView):
    """
    POST /api/notifications/{id}/read/
    通知を既読にする
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, notification_id: int):
        notif = get_object_or_404(Notification, id=notification_id, user=request.user)
        if not notif.is_read:
            notif.is_read = True
            notif.save(update_fields=["is_read"])
        return Response({"ok": True}, status=status.HTTP_200_OK)


# ==============================
# ★ お気に入り系
# ==============================
class FavoritesListAPIView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Product.objects.filter(
            favorited_by__user=self.request.user
        ).order_by("-created_at")


class FavoriteToggleAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        Favorite.objects.get_or_create(user=request.user, product=product)
        return Response({"ok": True, "is_favorite": True}, status=status.HTTP_200_OK)

    def delete(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        Favorite.objects.filter(user=request.user, product=product).delete()
        return Response({"ok": True, "is_favorite": False}, status=status.HTTP_200_OK)


# ==============================
# ログインAPI
# ==============================
@method_decorator(csrf_exempt, name="dispatch")
class LoginAPIView(APIView):
    def post(self, request):
        username = (request.data.get("username") or "").strip()
        password = request.data.get("password") or ""

        if not username or not password:
            return Response(
                {"ok": False, "error": "username と password が必要です"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=username, password=password)
        if user is None:
            return Response(
                {"ok": False, "error": "ユーザー名またはパスワードが違います"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        login(request, user)
        return Response(
            {"ok": True, "studentId": user.username, "displayName": user.first_name},
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_exempt, name="dispatch")
class RegisterAPIView(APIView):
    def post(self, request):
        student_id = (request.data.get("studentId") or "").strip()
        display_name = (request.data.get("username") or "").strip()
        password = request.data.get("password") or ""

        if not student_id or not display_name or not password:
            return Response(
                {"ok": False, "error": "studentId / username / password が必要です"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(username=student_id).exists():
            return Response(
                {"ok": False, "error": "この学籍番号は既に登録されています"},
                status=status.HTTP_409_CONFLICT,
            )

        user = User.objects.create_user(username=student_id, password=password)
        user.first_name = display_name
        user.save()

        login(request, user)

        return Response(
            {"ok": True, "studentId": user.username, "displayName": user.first_name},
            status=status.HTTP_201_CREATED,
        )


class MeAPIView(APIView):
    def get(self, request):
        if not request.user.is_authenticated:
            return Response({"ok": False}, status=status.HTTP_401_UNAUTHORIZED)

        return Response(
            {"ok": True, "studentId": request.user.username, "displayName": request.user.first_name},
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_exempt, name="dispatch")
class LogoutAPIView(APIView):
    def post(self, request):
        logout(request)
        return Response({"ok": True}, status=status.HTTP_200_OK)


class CsrfAPIView(APIView):
    def get(self, request):
        token = get_token(request)
        return Response({"ok": True, "csrftoken": token}, status=status.HTTP_200_OK)


# ==============================
# お問い合わせAPI
# ==============================
class ContactAPIView(APIView):
    """ログイン済みユーザーからのお問い合わせを保存する"""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = InquirySerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        inquiry = Inquiry.objects.create(
            user=request.user,
            category=serializer.validated_data.get("category", "general"),
            name=serializer.validated_data.get("name", ""),
            email=serializer.validated_data.get("email", ""),
            message=serializer.validated_data["message"],
        )

        return Response({"ok": True, "id": inquiry.id}, status=status.HTTP_201_CREATED)