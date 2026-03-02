from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),

        ("products", "0008_product_is_sold"),
    ]

    operations = [
        migrations.CreateModel(
            name="Inquiry",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "category",
                    models.CharField(
                        choices=[("general", "一般"), ("trouble", "不具合"), ("trade", "取引について")],
                        default="general",
                        max_length=20,
                        verbose_name="種別",
                    ),
                ),
                ("name", models.CharField(blank=True, max_length=100, verbose_name="お名前")),
                ("email", models.EmailField(blank=True, max_length=254, verbose_name="メール")),
                ("message", models.TextField(verbose_name="内容")),
                (
                    "status",
                    models.CharField(
                        choices=[("new", "未対応"), ("working", "対応中"), ("done", "完了")],
                        default="new",
                        max_length=20,
                        verbose_name="状態",
                    ),
                ),
                (
                    "created_at",
                    models.DateTimeField(default=django.utils.timezone.now, verbose_name="作成日時"),
                ),
                (
                    "user",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="inquiries",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="送信ユーザー",
                    ),
                ),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
    ]
