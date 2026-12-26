import pytest

from backend.main import search


@pytest.mark.parametrize("typed, expected", [
    ("MIT", "Massachusetts Institute of Technology"),
    ("m.i.t.", "Massachusetts Institute of Technology"),
    ("uva", "University of Virginia-Main Campus"),
    ("virginia tech", "Virginia Polytechnic Institute and State University"),
    ("penn state", "Pennsylvania State University-Main Campus"),
    ("gmu", "George Mason University"),
    ("vcu", "Virginia Commonwealth University"),
    ("jmu", "James Madison University"),
    ("william and mary", "William & Mary"),
    ("stanford", "Stanford University"),
])
def test_best_match_comes_first(typed, expected):
    assert search(typed)[0]["name"] == expected


def test_mit_does_not_match_smith():
    assert all("Smith" not in c["name"] for c in search("mit"))


def test_nonsense_and_empty_find_nothing():
    assert search("zzzzqq") == []
    assert search("") == []
