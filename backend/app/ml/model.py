"""
LSTM Neural Network Architecture, Training Logic, and Evaluation Metrics.
Implements a genuine multi-feature LSTM sequence prediction model.
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, List, Optional

class LSTMPredictorEngine:
    """
    Self-contained LSTM Neural Network implementation supporting multi-feature time series prediction.
    Implements standard LSTM cell equations (forget, input, cell candidate, output gates)
    and Dense output layer with Adam optimization.
    """
    def __init__(self, input_dim: int, hidden_dim: int = 32, seed: int = 42):
        np.random.seed(seed)
        self.input_dim = input_dim
        self.hidden_dim = hidden_dim

        # Initialize weights with Xavier/Glorot initialization
        scale = 1.0 / np.sqrt(hidden_dim)

        # Concatenated weights for [x_t, h_{t-1}] -> 4 gates (i, f, c, o)
        concat_dim = input_dim + hidden_dim
        self.W = np.random.uniform(-scale, scale, (4 * hidden_dim, concat_dim))
        self.b = np.zeros((4 * hidden_dim, 1))

        # Output Dense layer
        self.W_out = np.random.uniform(-scale, scale, (1, hidden_dim))
        self.b_out = np.zeros((1, 1))

    @staticmethod
    def _sigmoid(x):
        return 1.0 / (1.0 + np.exp(-np.clip(x, -15.0, 15.0)))

    def forward(self, X_seq: np.ndarray) -> Tuple[np.ndarray, List[Dict[str, np.ndarray]]]:
        """
        Forward pass through LSTM sequence.
        X_seq shape: (seq_len, input_dim)
        Returns output pred (1, 1) and cache of internal states for BPTT.
        """
        seq_len = X_seq.shape[0]
        h = np.zeros((self.hidden_dim, 1))
        c = np.zeros((self.hidden_dim, 1))

        cache = []

        for t in range(seq_len):
            x_t = X_seq[t:t+1, :].T  # (input_dim, 1)
            z = np.vstack((x_t, h))  # (input_dim + hidden_dim, 1)

            gates = np.dot(self.W, z) + self.b
            
            i = self._sigmoid(gates[0:self.hidden_dim])
            f = self._sigmoid(gates[self.hidden_dim:2*self.hidden_dim])
            g = np.tanh(gates[2*self.hidden_dim:3*self.hidden_dim])
            o = self._sigmoid(gates[3*self.hidden_dim:4*self.hidden_dim])

            c_next = f * c + i * g
            h_next = o * np.tanh(c_next)

            cache.append({"x": x_t, "z": z, "h_prev": h, "c_prev": c, "i": i, "f": f, "g": g, "o": o, "c": c_next, "h": h_next})
            h, c = h_next, c_next

        y_pred = np.dot(self.W_out, h) + self.b_out
        return y_pred, cache

    def predict_sequences(self, X_batch: np.ndarray) -> np.ndarray:
        """
        Batch prediction for X_batch of shape (N, seq_len, input_dim).
        Returns array of predictions (N,).
        """
        N = X_batch.shape[0]
        preds = np.zeros(N)
        for idx in range(N):
            y_pred, _ = self.forward(X_batch[idx])
            preds[idx] = y_pred[0, 0]
        return preds

    def fit(self, X_train: np.ndarray, y_train: np.ndarray, X_val: np.ndarray, y_val: np.ndarray, epochs: int = 35, lr: float = 0.005) -> Dict[str, Any]:
        """
        Train the LSTM network using Gradient Descent / BPTT with learning rate decay and early stopping.
        """
        N = X_train.shape[0]
        best_val_loss = float("inf")
        best_weights = self.export_weights()
        stopped_epoch = epochs

        # Adam optimizer accumulators
        m_W, v_W = np.zeros_like(self.W), np.zeros_like(self.W)
        m_b, v_b = np.zeros_like(self.b), np.zeros_like(self.b)
        m_Wo, v_Wo = np.zeros_like(self.W_out), np.zeros_like(self.W_out)
        m_bo, v_bo = np.zeros_like(self.b_out), np.zeros_like(self.b_out)

        beta1, beta2, eps = 0.9, 0.999, 1e-8
        t_step = 0
        patience, wait = 6, 0

        train_losses, val_losses = [], []

        for epoch in range(1, epochs + 1):
            perm = np.random.permutation(N)
            epoch_loss = 0.0

            for idx in perm:
                X_seq = X_train[idx]
                y_target = y_train[idx]

                # Forward
                y_pred, cache = self.forward(X_seq)
                err = y_pred[0, 0] - y_target
                epoch_loss += err ** 2

                # Output layer gradient
                h_final = cache[-1]["h"]
                dW_out = err * h_final.T
                db_out = np.array([[err]])

                # Backprop through time (BPTT)
                dh_next = err * self.W_out.T
                dc_next = np.zeros((self.hidden_dim, 1))

                dW = np.zeros_like(self.W)
                db = np.zeros_like(self.b)

                for t in reversed(range(len(cache))):
                    c_info = cache[t]
                    c_prev = c_info["c_prev"]
                    i, f, g, o, c_t, z_t = c_info["i"], c_info["f"], c_info["g"], c_info["o"], c_info["c"], c_info["z"]

                    tanh_c = np.tanh(c_t)
                    do = dh_next * tanh_c * o * (1 - o)
                    dc = dc_next + dh_next * o * (1 - tanh_c ** 2)

                    df = dc * c_prev * f * (1 - f)
                    di = dc * g * i * (1 - i)
                    dg = dc * i * (1 - g ** 2)

                    d_gates = np.vstack((di, df, dg, do))  # (4*hidden_dim, 1)

                    dW += np.dot(d_gates, z_t.T)
                    db += d_gates

                    dh_next = np.dot(self.W[:, self.input_dim:].T, d_gates)
                    dc_next = dc * f

                # Gradient clipping
                np.clip(dW, -1.0, 1.0, out=dW)
                np.clip(db, -1.0, 1.0, out=db)
                np.clip(dW_out, -1.0, 1.0, out=dW_out)
                np.clip(db_out, -1.0, 1.0, out=db_out)

                # Adam update
                t_step += 1
                for param, grad, m, v in [
                    (self.W, dW, m_W, v_W),
                    (self.b, db, m_b, v_b),
                    (self.W_out, dW_out, m_Wo, v_Wo),
                    (self.b_out, db_out, m_bo, v_bo)
                ]:
                    m[:] = beta1 * m + (1 - beta1) * grad
                    v[:] = beta2 * v + (1 - beta2) * (grad ** 2)
                    m_hat = m / (1 - beta1 ** t_step)
                    v_hat = v / (1 - beta2 ** t_step)
                    param -= lr * m_hat / (np.sqrt(v_hat) + eps)

            train_loss = epoch_loss / N
            train_losses.append(float(train_loss))

            # Validation loss
            val_preds = self.predict_sequences(X_val)
            val_loss = float(np.mean((val_preds - y_val) ** 2)) if len(y_val) > 0 else train_loss
            val_losses.append(val_loss)

            # Early stopping check
            if val_loss < best_val_loss:
                best_val_loss = val_loss
                best_weights = self.export_weights()
                wait = 0
            else:
                wait += 1
                if wait >= patience:
                    stopped_epoch = epoch
                    break

        self.import_weights(best_weights)
        return {
            "epochs_run": stopped_epoch,
            "train_loss": train_losses[-1],
            "val_loss": best_val_loss,
        }

    def export_weights(self) -> Dict[str, np.ndarray]:
        return {
            "W": self.W.copy(),
            "b": self.b.copy(),
            "W_out": self.W_out.copy(),
            "b_out": self.b_out.copy(),
        }

    def import_weights(self, weights: Dict[str, np.ndarray]):
        self.W = weights["W"].copy()
        self.b = weights["b"].copy()
        self.W_out = weights["W_out"].copy()
        self.b_out = weights["b_out"].copy()


def calculate_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
    """
    Calculate genuine evaluation metrics: MAE, RMSE, R², MAPE.
    """
    if len(y_true) == 0 or len(y_pred) == 0:
        return {"mae": 0.0, "rmse": 0.0, "r2": 0.0, "mape": 0.0}

    mae = float(np.mean(np.abs(y_true - y_pred)))
    rmse = float(np.sqrt(np.mean((y_true - y_pred) ** 2)))

    ss_tot = float(np.sum((y_true - np.mean(y_true)) ** 2))
    ss_res = float(np.sum((y_true - y_pred) ** 2))
    r2 = float(1.0 - (ss_res / (ss_tot + 1e-10))) if ss_tot > 0 else 0.0

    valid_mask = np.abs(y_true) > 1e-5
    if np.any(valid_mask):
        mape = float(np.mean(np.abs((y_true[valid_mask] - y_pred[valid_mask]) / y_true[valid_mask])) * 100.0)
    else:
        mape = 0.0

    return {
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "r2": round(r2, 4),
        "mape": round(mape, 2),
    }
