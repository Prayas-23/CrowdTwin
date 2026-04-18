import torch
import cv2
import numpy as np
from CSRNet import CSRNet

# Load model
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = CSRNet().to(device)
model.load_state_dict(torch.load("csrnet_model.pth", map_location=device))
model.eval()

# Load test image
image_path = "data/test.jpg"
image = cv2.imread(image_path)
image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
image = cv2.resize(image, (768, 1024))
image = np.transpose(image, (2, 0, 1)) / 255.0  # Normalize
image = torch.tensor(image, dtype=torch.float32).unsqueeze(0).to(device)

# Predict
with torch.no_grad():
    output = model(image)

# Display count
estimated_count = int(output.sum().item())
print(f"Estimated Head Count: {estimated_count}")
