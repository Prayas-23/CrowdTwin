import os
import scipy.io
import numpy as np
import cv2
from scipy.ndimage import gaussian_filter

# Define paths
image_dir = "data/ShanghaiTech/part_A/train_data/images"
mat_dir = "data/ShanghaiTech/part_A/train_data/ground-truth"
output_dir = "data/ShanghaiTech/part_A/train_data/ground_truth_npy"

# Ensure output directory exists
os.makedirs(output_dir, exist_ok=True)

# Function to generate density maps
def generate_density_map(image_path, mat_path, npy_path):
    image = cv2.imread(image_path)
    height, width, _ = image.shape

    # Load ground truth points
    try:
        mat = scipy.io.loadmat(mat_path)
    except FileNotFoundError:
        print(f"Error: {mat_path} not found!")
        return

    # Make sure the expected keys exist in the mat file
    points = mat.get("image_info", None)
    if points is None:
        print(f"Warning: No crowd points found in {mat_path}")
        return  # Skip this image

    points = points[0, 0][0, 0][0]  # Extract crowd coordinates

    # Create an empty density map
    density_map = np.zeros((height, width), dtype=np.float32)

    # Place points and apply Gaussian blur
    for point in points:
        x, y = int(point[0]), int(point[1])
        if 0 <= x < width and 0 <= y < height:
            density_map[y, x] = 1

    density_map = gaussian_filter(density_map, sigma=15)  # Smooth the density map

    # Save as .npy
    np.save(npy_path, density_map)
    print(f"Saved: {npy_path}")

# Process all images
for image_name in os.listdir(image_dir):
    if not image_name.endswith('.jpg'):
        continue

    image_path = os.path.join(image_dir, image_name)

    # Change the filename pattern to match 'GT_' prefix in the .mat files
    mat_name = "GT_" + image_name.replace('.jpg', '.mat')
    mat_path = os.path.join(mat_dir, mat_name)

    # Debugging: Check if the .mat file exists
    print(f"Checking for: {mat_path}")

    npy_path = os.path.join(output_dir, image_name.replace('.jpg', '.npy'))

    if os.path.exists(mat_path):
        generate_density_map(image_path, mat_path, npy_path)
    else:
        print(f"Warning: {mat_path} not found!")

print("✅ All density maps have been generated!")
