import React, { useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TextField,
	Button,
	Box,
	CircularProgress,
} from "@mui/material";
import { UserProfile } from "../../types/user";
import { updateUser } from "../../api/users.service";

interface ProfileEditModalProps {
	open: boolean;
	onClose: () => void;
	user: UserProfile;
	onUpdateSuccess: () => void;
}

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
	open,
	onClose,
	user,
	onUpdateSuccess,
}) => {
	const [formData, setFormData] = useState({
		firstName: user.firstName,
		lastName: user.lastName,
		email: user.email,
		avatarUrl: user.avatarUrl || "",
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError(null);
		try {
			await updateUser(user.id, formData);
			onUpdateSuccess();
		} catch (err) {
			setError("Error al actualizar el perfil. Por favor, intente de nuevo.");
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogTitle>Editar Perfil</DialogTitle>
			<form onSubmit={handleSubmit}>
				<DialogContent>
					<Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 1 }}>
						<TextField
							label="Nombre"
							name="firstName"
							value={formData.firstName}
							onChange={handleChange}
							fullWidth
							required
						/>
						<TextField
							label="Apellido"
							name="lastName"
							value={formData.lastName}
							onChange={handleChange}
							fullWidth
							required
						/>
						<TextField
							label="Email"
							name="email"
							type="email"
							value={formData.email}
							onChange={handleChange}
							fullWidth
							required
						/>
						<TextField
							label="URL del Avatar"
							name="avatarUrl"
							value={formData.avatarUrl}
							onChange={handleChange}
							fullWidth
						/>
						{error && (
							<Box sx={{ color: "error.main", fontSize: "0.875rem" }}>
								{error}
							</Box>
						)}
					</Box>
				</DialogContent>
				<DialogActions sx={{ p: 3 }}>
					<Button onClick={onClose} color="inherit">
						Cancelar
					</Button>
					<Button type="submit" variant="contained" disabled={loading}>
						{loading ? <CircularProgress size={24} /> : "Guardar Cambios"}
					</Button>
				</DialogActions>
			</form>
		</Dialog>
	);
};

export default ProfileEditModal;
