from peewee import Model, CharField, IntegerField, DateTimeField
from datetime import datetime
from .db import db

# ニックネームの最大文字数
NICKNAME_MAX_LENGTH = 8


class Score(Model):
    nickname = CharField(max_length=NICKNAME_MAX_LENGTH)
    time_ms = IntegerField()  # クリアタイム（ミリ秒）
    created_at = DateTimeField(default=datetime.now)

    class Meta:
        database = db
