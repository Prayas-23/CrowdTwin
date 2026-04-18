import torch
import cv2
import numpy as np
from CSRNet import CSRNet
import torchvision.transforms as transforms
print(torch.cuda.is_available())

# Load the trained model
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = CSRNet().to(device)
model.load_state_dict(torch.load("csrnet_model.pth", map_location=device))
model.eval()  # Set model to evaluation mode

# Define image transformation (matching training preprocessing)
transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

def preprocess_frame(frame, target_size=(768, 1024)):
    """
    Resizes the frame while maintaining aspect ratio by padding instead of stretching.
    """
    h, w, _ = frame.shape
    target_h, target_w = target_size

    # Compute aspect ratio
    aspect_ratio = w / h
    target_aspect_ratio = target_w / target_h

    if aspect_ratio > target_aspect_ratio:
        new_w = target_w
        new_h = int(target_w / aspect_ratio)
    else:
        new_h = target_h
        new_w = int(target_h * aspect_ratio)

    # Resize while maintaining aspect ratio
    resized_frame = cv2.resize(frame, (new_w, new_h))

    # Create a blank (black) image with the target size
    padded_frame = np.zeros((target_h, target_w, 3), dtype=np.uint8)

    # Center the resized image
    y_offset = (target_h - new_h) // 2
    x_offset = (target_w - new_w) // 2
    padded_frame[y_offset:y_offset+new_h, x_offset:x_offset+new_w] = resized_frame

    return padded_frame

def estimate_headcount(frame):
    """
    Processes a frame, estimates headcount, and generates a heatmap.
    """
    # Resize frame with padding (to match model input size)
    frame_resized = preprocess_frame(frame)

    # Convert to tensor and normalize
    img = transform(frame_resized).unsqueeze(0).to(device)

    # Pass frame through the model
    with torch.no_grad():
        output = model(img)  # Forward pass

    # Compute estimated headcount
    headcount = int(output.sum().item())

    # Convert density map to heatmap
    density_map = output.squeeze().cpu().numpy()  # Remove extra dimensions
    density_map = cv2.normalize(density_map, None, 0, 255, cv2.NORM_MINMAX)
    density_map = density_map.astype(np.uint8)  # Convert to 8-bit grayscale

    # Apply heatmap
    heatmap = cv2.applyColorMap(density_map, cv2.COLORMAP_JET)
    heatmap = cv2.resize(heatmap, (frame.shape[1], frame.shape[0]))  # Match original frame size

    # Overlay heatmap on original frame
    overlay = cv2.addWeighted(frame, 0.6, heatmap, 0.4, 0)

    return headcount, overlay

# Open video file (or use webcam with 0)
video_path = "crowdVD.mp4"  # Change to "0" for webcam
cap = cv2.VideoCapture(video_path)

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break  # Exit loop if no frame is captured

    # Get headcount and heatmap overlay
    count, overlay = estimate_headcount(frame)

    # Display headcount on the frame
    cv2.putText(overlay, f'Headcount: {count}', (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 
                1, (0, 255, 0), 2, cv2.LINE_AA)

    # Show the frame with overlay
    cv2.imshow("Crowd Counting", overlay)

    # Press 'q' to quit
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# Release resources
cap.release()
cv2.destroyAllWindows()
