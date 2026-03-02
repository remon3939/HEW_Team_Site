from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r"products", views.ProductViewSet)
# /api/products/
# /api/products/{id}/
# /api/products/{id}/download/
# /api/products/{id}/pickup-dates/

urlpatterns = [
    # ==============================
    # 商品系
    # ==============================
    path("products-list/", views.ProductListAPIView.as_view(), name="product-list"),

    # ==============================
    # 認証系
    # ==============================
    path("auth/login/", views.LoginAPIView.as_view(), name="auth-login"),
    path("auth/register/", views.RegisterAPIView.as_view(), name="auth-register"),
    path("auth/me/", views.MeAPIView.as_view(), name="auth-me"),
    path("auth/logout/", views.LogoutAPIView.as_view(), name="auth-logout"),
    path("auth/csrf/", views.CsrfAPIView.as_view(), name="auth-csrf"),

    # ==============================
    # お問い合わせ
    # ==============================
    path("contact/", views.ContactAPIView.as_view(), name="contact"),

    # ==============================
    # お気に入り
    # ==============================
    path("favorites/", views.FavoritesListAPIView.as_view(), name="favorites-list"),
    path(
        "favorites/<int:product_id>/",
        views.FavoriteToggleAPIView.as_view(),
        name="favorite-toggle",
    ),


    # ==============================
    # 注文：一覧（購入者/出品者）
    # ==============================
    path("orders/", views.OrdersListAPIView.as_view(), name="orders-list"),

    # ==============================
    # 注文：出品者が承認/拒否
    # ==============================
    path(
        "orders/<int:order_id>/decision/",
        views.OrderDecisionAPIView.as_view(),
        name="order-decision",
    ),

    # ==============================
    # 通知
    # ==============================
    path(
        "notifications/",
        views.NotificationListAPIView.as_view(),
        name="notifications-list",
    ),
    path(
        "notifications/<int:notification_id>/read/",
        views.NotificationReadAPIView.as_view(),
        name="notifications-read",
    ),

    # ==============================
    # Router（products）
    # ==============================
    path("", include(router.urls)),
]