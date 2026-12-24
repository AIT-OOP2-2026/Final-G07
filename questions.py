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
    """実在しない電話番号をランダムに作る（3桁-4桁-4桁の11桁。ハイフンは付けない）

    携帯電話の番号は、090や070の次の数字に0を使わない決まりなので、
    0900 と 0700 で始まる11桁の番号は実在しない（0800 は実在するので使わない）
    """
    start = random.choice(['0900', '0700'])
    return start + f'{random.randint(0, 9999999):07d}'


def get_random_question():
    """お題をランダムに1つ作って返す。値はすべて文字列"""
    return {
        'name': random.choice(NAMES),
        'age': make_age(),
        'phone': make_phone(),
    }
