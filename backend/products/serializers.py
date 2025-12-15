from rest_framework import serializers
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        # 必要なカラムだけ並べる（modelのフィールド名に合わせて）
        fields = [
            "id",
            "name",
            "price",
            "description",
            "image",
            "created_at",
        ]

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'