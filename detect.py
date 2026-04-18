from flask import Flask, render_template, Response
import cv2
import torch
from CSRNet import CSRNet

app = Flask(__name__)
cap = cv2.VideoCapture(0)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = CSRNet().to(device)
model.load_state_dict(torch.load("models/csrnet_model.pth"))
model.eval()

def detect_people(frame):
    img = cv2.resize(frame, (768, 1024))
    img = torch.tensor(img.transpose(2, 0, 1) / 255.0, dtype=torch.float32).unsqueeze(0).to(device)
    with torch.no_grad():
        output = model(img)
    return int(output.sum().item())

@app.route('/video_feed')
def video_feed():
    return Response(detect_people(cap.read()), mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == '__main__':
    app.run(debug=True)
