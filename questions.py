import random

# 名前の一覧（すべて架空の人物）
NAMES = [
    'さとうはな',
    'すずきたろう',
    'たかはしゆい',
    'たなかけんた',
    'いとうさくら',
    'わたなべりく',
    'やまもとあおい',
    'なかむらそうた',
    'こばやしめい',
    'かとうはると',
]


def make_age():
    """0〜100歳をランダムに作る。3桁の文字にして返す（例：7 → '007'）"""
    return f'{random.randint(0, 100):03d}'


def make_phone():
    """電話番号をランダムに作る（ハイフンなしの11桁）

    実在の番号を避けるため、0900000 で始めて、最後の4桁だけを変える
    """
    return f'0900000{random.randint(0, 9999):04d}'


def get_random_question():
    """お題をランダムに1つ作って返す。値はすべて文字列"""
    return {
        'name': random.choice(NAMES),
        'age': make_age(),
        'phone': make_phone(),
    }
