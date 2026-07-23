import { useState, useEffect, useRef } from 'react';
import {
  Box, Paper, Typography, TextField, Button, Avatar, CircularProgress,
} from '@mui/material';
import { Send } from '@mui/icons-material';
import { getTeamMessages, postTeamMessage } from '../../api/teams.service';
import { useAuth } from '../../hooks/useAuth';
import type { TeamMessage } from '../../types/team';
import { ROLE_LABELS } from '../../types/team';

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

const ROLE_COLORS: Record<string, string> = {
  ADMIN: '#7C3AED',
  MENTOR: '#2563EB',
  PARTICIPANT: '#059669',
  JUDGE: '#D97706',
  NGO_MANAGER: '#0891B2',
  COMPANY_MANAGER: '#DC2626',
};

interface TeamForumProps {
  teamId: string;
}

export default function TeamForum({ teamId }: TeamForumProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<TeamMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    getTeamMessages(teamId)
      .then((data) => {
        const sorted = [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        setMessages(sorted);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [teamId]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      const msg = await postTeamMessage(teamId, trimmed);
      setMessages((prev) => [msg, ...prev]);
      setText('');
      // scroll al mensaje más reciente (ahora al principio)
      setTimeout(() => {
        listRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 50);
    } catch {
      // silent
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Paper sx={{ borderRadius: 2, border: '1px solid #E2E8F0', p: 3 }}>
      <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
        Foro del equipo
      </Typography>

      {/* Formulario */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <TextField
          fullWidth
          multiline
          maxRows={4}
          placeholder="Escribí un mensaje..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              bgcolor: '#F8FAFC',
            },
          }}
        />
        <Button
          variant="contained"
          onClick={handleSend}
          disabled={!text.trim() || sending}
          sx={{
            minWidth: 48,
            height: 40,
            borderRadius: 2,
            alignSelf: 'flex-end',
          }}
        >
          {sending ? <CircularProgress size={20} color="inherit" /> : <Send />}
        </Button>
      </Box>

      {/* Lista de mensajes */}
      <Box
        ref={listRef}
        sx={{
          maxHeight: 480,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          pr: 1,
        }}
      >
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : messages.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            No hay mensajes todavía. ¡Sé el primero en escribir!
          </Typography>
        ) : (
          messages.map((msg) => {
            const { author } = msg;
            const initials = getInitials(author.firstName, author.lastName);
            const roleLabel = ROLE_LABELS[author.role] || author.role;
            const roleColor = ROLE_COLORS[author.role] || '#64748B';
            const isMine = author.userId === user?.id;

            return (
              <Box
                key={msg.id}
                sx={{
                  display: 'flex',
                  gap: 1.5,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: isMine ? '#EFF6FF' : 'transparent',
                  border: isMine ? '1px solid #DBEAFE' : '1px solid transparent',
                }}
              >
                {/* Avatar */}
                {author.avatarUrl ? (
                  <Avatar src={author.avatarUrl} sx={{ width: 40, height: 40, mt: 0.5 }} />
                ) : (
                  <Avatar sx={{ width: 40, height: 40, fontSize: '0.85rem', bgcolor: roleColor, mt: 0.5 }}>
                    {initials}
                  </Avatar>
                )}

                {/* Contenido */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {author.firstName} {author.lastName}
                    </Typography>
                    <Box
                      sx={{
                        display: 'inline-block',
                        px: 1,
                        py: 0.25,
                        borderRadius: 1,
                        bgcolor: `${roleColor}18`,
                        color: roleColor,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        lineHeight: 1.4,
                      }}
                    >
                      {roleLabel}
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                      {formatTime(msg.createdAt)}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#1E293B', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {msg.content}
                  </Typography>
                </Box>
              </Box>
            );
          })
        )}
      </Box>
    </Paper>
  );
}
