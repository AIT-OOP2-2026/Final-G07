
import random

# お題の一覧（すべて架空の人物）
# 値はすべて文字列。年齢は3桁、電話番号はハイフンなし
QUESTIONS = [
    {'name': 'さとうはな'},
    {'name': 'すずきたろう'},
    {'name': 'たかはしゆい'},
    {'name': 'たなかけんた'},
    {'name': 'いとうさくら'},
    {'name': 'わたなべりく'},
    {'name': 'やまもとあおい'},
    {'name': 'なかむらそうた'},
    {'name': 'こばやしめい'},
    {'name': 'かとうはると'},
]


def get_random_question():
    """お題をランダムに1つ返す"""
    return random.choice(QUESTIONS)