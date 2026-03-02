from django.core.management.base import BaseCommand
from django.contrib.auth.models import User


class Command(BaseCommand):
    help = "Create easy-to-use test accounts (student + admin) for local development."

    def handle(self, *args, **options):
        # 学生テストユーザー
        student_id = "11111111"
        student_pass = "pass1234"
        student_name = "テスト太郎"

        user, created = User.objects.get_or_create(username=student_id)
        if created:
            user.set_password(student_pass)
            user.first_name = student_name
            user.save()
            self.stdout.write(self.style.SUCCESS(f"Created test student: {student_id} / {student_pass}"))
        else:
            # 既に居る場合はパスだけ揃える（デバッグしやすくする）
            user.set_password(student_pass)
            if not user.first_name:
                user.first_name = student_name
            user.save()
            self.stdout.write(self.style.WARNING(f"Updated test student: {student_id} / {student_pass}"))

        # 管理者（Django admin用）
        admin_id = "admin"
        admin_pass = "admin1234"
        admin_email = "admin@example.com"

        admin_user = User.objects.filter(username=admin_id).first()
        if not admin_user:
            admin_user = User.objects.create_superuser(
                username=admin_id,
                email=admin_email,
                password=admin_pass,
            )
            self.stdout.write(self.style.SUCCESS(f"Created admin: {admin_id} / {admin_pass}"))
        else:
            # 管理者化 + パスワード固定
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.email = admin_user.email or admin_email
            admin_user.set_password(admin_pass)
            admin_user.save()
            self.stdout.write(self.style.WARNING(f"Updated admin: {admin_id} / {admin_pass}"))

        self.stdout.write(self.style.SUCCESS("Done."))
