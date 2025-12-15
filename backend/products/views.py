from rest_framework import generics, viewsets 
from .models import Product
from .serializers import ProductSerializer


# GET専用：全商品一覧
class ProductListAPIView(generics.ListAPIView):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer