MAX_FILES = 5
MAX_FILE_BYTES = 20 * 1024 * 1024
MAX_BODY_BYTES = MAX_FILES * MAX_FILE_BYTES + 1024 * 1024
MAX_PAGES = 5
IMAGE_FORMATS = {"PNG", "JPEG", "WEBP"}
PUBLIC_PATHS = {"/health"}

MIN_LAYER_CHARS = 20
PDF_SCALE = 2
MIN_TEXT_CHARS = 50

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "deepseek/deepseek-v4.1-flash-1017"
TIMEOUT = 120
MAX_TEXT_CHARS = 300_000
MIN_QUOTE_WORDS = 3

DIFFICULTIES = ("easy", "medium", "hard")
QUESTION_TYPES = ("true_false", "identification", "multiple_choice")
QUESTION_COUNTS = (10, 15, 20, 30)

CARD_COUNTS = (5, 10, 15)
FRONT_MAX_WORDS = 15

SUMMARY_MAX_PAGES = 30
SUMMARY_MAX_SCANS = 5
SUMMARY_MAX_TOPICS = 8

SCHEDULE_MAX_PAGES = 2
SCHEDULE_MAX_CLASSES = 60
SCHEDULE_IMAGE_SIDE = 2048
SCHEDULE_ZOOM_HALF = 0.55
DAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
