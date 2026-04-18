import os
import numpy as np
import matplotlib.pyplot as plt

# Define the directory with the density maps
output_dir = "data/ShanghaiTech/part_A/train_data/ground_truth_npy"

# Loop through all .npy files and display each density map
for npy_file in os.listdir(output_dir):
    if npy_file.endswith('.npy'):
        npy_path = os.path.join(output_dir, npy_file)
        density_map = np.load(npy_path)

        # Display the density map
        plt.imshow(density_map, cmap='hot')
        plt.colorbar()
        plt.title(f"Density Map: {npy_file}")
        plt.show()
