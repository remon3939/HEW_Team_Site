from django.db import models
from django.utils import timezone


class Product(models.Model):
    name = models.CharField(max_length=200, verbose_name='商品名')
    price = models.IntegerField(verbose_name='価格')
    description = models.TextField(verbose_name='商品説明', blank=True)
    image = models.ImageField(upload_to='products/', verbose_name='商品画像', blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now, verbose_name='作成日時')
    
    class Meta:
        verbose_name = '商品'
        verbose_name_plural = '商品'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.name

