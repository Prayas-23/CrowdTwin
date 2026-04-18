import os
import torch
import numpy as np
import cv2
from torch.utils.data import Dataset
import torch.nn.functional as F
from torchvision import transforms  # Import torchvision transforms

class CrowdDataset(Dataset):
    def __init__(self, image_dir, gt_dir, transform=None):
        self.image_dir = image_dir
        self.gt_dir = gt_dir
        self.transform = transform or transforms.Compose([
            transforms.ToTensor(),  # Convert image to (C, H, W)
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])  # Normalize like ImageNet
        ])
        self.image_filenames = [f for f in os.listdir(image_dir) if f.endswith('.jpg')]

    def __len__(self):
        return len(self.image_filenames)

    def __getitem__(self, idx):
        image_path = os.path.join(self.image_dir, self.image_filenames[idx])
        gt_path = os.path.join(self.gt_dir, self.image_filenames[idx].replace('.jpg', '.npy'))

        # 🛠️ Ensure image exists
        if not os.path.exists(image_path):
            raise RuntimeError(f"Image not found: {image_path}")

        # 🛠️ Load and preprocess image
        image = cv2.imread(image_path)
        if image is None:
            raise RuntimeError(f"Failed to load image: {image_path}")

        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        image = cv2.resize(image, (768, 1024))  # Resize to (768, 1024)
        image = self.transform(image)  # Convert to tensor (C, H, W)

        # 🛠️ Ensure density map exists
        if not os.path.exists(gt_path):
            raise RuntimeError(f"Missing density map: {gt_path}")

        # 🛠️ Load and preprocess density map
        density_map = np.load(gt_path)
        if len(density_map.shape) == 2:  # Ensure shape is (1, H, W)
            density_map = np.expand_dims(density_map, axis=0)

        density_map = torch.tensor(density_map, dtype=torch.float32)  # Convert to tensor
        density_map = F.interpolate(density_map.unsqueeze(0), size=(128, 96), mode="bilinear", align_corners=False).squeeze(0)

        return image, density_map
