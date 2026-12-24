from .db import db
from .score import Score, NICKNAME_MAX_LENGTH

# 作成するテーブルの一覧
MODELS = [
    Score,
]


# データベースの初期化関数
def initialize_database():
    db.connect()
    db.create_tables(MODELS, safe=True)
    db.close()
