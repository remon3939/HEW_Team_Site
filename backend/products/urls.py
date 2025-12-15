# /backend/products/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'products', views.ProductViewSet)  # /api/products/ でアクセス

urlpatterns = [
    # 一覧専用のAPIが欲しいならこれも
    path('products-list/', views.ProductListAPIView.as_view(), name='product-list'),
    path('', include(router.urls)),
]