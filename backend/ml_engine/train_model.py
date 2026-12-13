
import os
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report


# Synthetic educational training dataset
# These examples do not represent real attack instructions.

training_data = [
    # NORMAL EVENTS
    ("User logged in successfully using the registered device", "NORMAL"),
    ("Routine application access completed successfully", "NORMAL"),
    ("Scheduled system backup completed successfully", "NORMAL"),
    ("User accessed an authorized dashboard", "NORMAL"),
    ("Normal account activity recorded", "NORMAL"),
    ("Application service started successfully", "NORMAL"),
    ("Regular database maintenance completed", "NORMAL"),
    ("Authorized user updated their profile", "NORMAL"),
    ("Successful login from a registered device", "NORMAL"),
    ("Normal network activity recorded", "NORMAL"),
    ("Routine application health check passed", "NORMAL"),
    ("User accessed an approved resource", "NORMAL"),
    ("Scheduled report generated successfully", "NORMAL"),
    ("System update completed successfully", "NORMAL"),
    ("Regular user session ended normally", "NORMAL"),
    ("Authorized file access recorded", "NORMAL"),
    ("Application response time within normal range", "NORMAL"),
    ("Routine service availability check passed", "NORMAL"),
    ("User changed account preferences successfully", "NORMAL"),
    ("Normal authentication process completed", "NORMAL"),

    # SUSPICIOUS EVENTS
    ("Multiple unsuccessful login attempts recorded", "SUSPICIOUS"),
    ("Unusual account access pattern detected", "SUSPICIOUS"),
    ("Unknown device attempted to access an account", "SUSPICIOUS"),
    ("Unexpected privilege change detected in test event", "SUSPICIOUS"),
    ("Repeated authentication failures recorded", "SUSPICIOUS"),
    ("Unusual access activity outside normal usage pattern", "SUSPICIOUS"),
    ("Synthetic test event indicates suspicious account activity", "SUSPICIOUS"),
    ("Unexpected application access request detected", "SUSPICIOUS"),
    ("Multiple account access warnings recorded", "SUSPICIOUS"),
    ("Unrecognized device activity requires review", "SUSPICIOUS"),
    ("Abnormal login frequency detected in synthetic test", "SUSPICIOUS"),
    ("Unexpected system configuration change recorded", "SUSPICIOUS"),
    ("Unusual network activity requires investigation", "SUSPICIOUS"),
    ("Repeated access failures detected in test environment", "SUSPICIOUS"),
    ("Suspicious session activity recorded for review", "SUSPICIOUS"),
    ("Unexpected account permission request detected", "SUSPICIOUS"),
    ("Synthetic event indicates an unusual access pattern", "SUSPICIOUS"),
    ("Multiple security warnings recorded", "SUSPICIOUS"),
    ("Unusual application activity flagged for review", "SUSPICIOUS"),
    ("Unknown source activity detected in synthetic event", "SUSPICIOUS"),
]


texts = [item[0] for item in training_data]
labels = [item[1] for item in training_data]


# Split the dataset into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    texts,
    labels,
    test_size=0.25,
    random_state=42,
    stratify=labels
)


# Build the machine learning pipeline
model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            max_features=1000
        )
    ),
    (
        "classifier",
        LogisticRegression(
            max_iter=1000,
            random_state=42
        )
    )
])


# Train the model
model.fit(X_train, y_train)


# Evaluate the model
predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("\n===== ML MODEL TRAINING RESULTS =====")
print("Training samples:", len(X_train))
print("Testing samples:", len(X_test))
print("Accuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))


# Save the trained model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "ml_models")

os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(MODEL_DIR, "security_model.joblib")

joblib.dump(model, MODEL_PATH)

print("\nModel saved successfully!")
print("Location:", MODEL_PATH)


# Test sample predictions
test_samples = [
    "User logged in successfully from registered device",
    "Multiple unsuccessful login attempts detected",
    "Routine application backup completed"
]

print("\n===== SAMPLE PREDICTIONS =====")

for sample in test_samples:
    prediction = model.predict([sample])[0]
    probability = max(model.predict_proba([sample])[0])

    print("\nEvent:", sample)
    print("Prediction:", prediction)
    print("Confidence:", round(probability * 100, 2), "%")
