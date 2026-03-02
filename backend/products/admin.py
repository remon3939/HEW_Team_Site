from django.contrib import admin
from .models import Product, Inquiry


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'description')


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ('id', 'category', 'status', 'user', 'email', 'created_at')
    list_filter = ('category', 'status', 'created_at')
    search_fields = ('email', 'name', 'message', 'user__username', 'user__first_name')

