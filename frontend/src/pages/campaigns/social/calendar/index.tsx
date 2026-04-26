import { Box, Button, Card, CardContent, Chip, IconButton, Stack, Typography } from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import { useMemo, useState } from 'react';
import { ACL } from 'src/@core/utils/acl';
import useFetchContentCalendar from 'src/hooks/query/content/useFetchContentCalendar';

const STATUS_COLORS: Record<string, string> = {
  draft: '#9e9e9e',
  review: '#2196f3',
  approved: '#9155FD',
  scheduled: '#ff9800',
  published: '#4caf50',
  failed: '#f44336',
};

const ContentCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState<Dayjs>(dayjs().startOf('month'));

  const start = currentMonth.startOf('month').toISOString();
  const end = currentMonth.endOf('month').toISOString();

  const { data: calendar = {} } = useFetchContentCalendar({ start, end });

  const daysInMonth = currentMonth.daysInMonth();
  const firstDayOfWeek = currentMonth.startOf('month').day();

  const days = useMemo(() => {
    const result: (Dayjs | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) result.push(null);
    for (let i = 1; i <= daysInMonth; i++) {
      result.push(currentMonth.date(i));
    }

    return result;
  }, [currentMonth, daysInMonth, firstDayOfWeek]);

  const todayStr = dayjs().format('YYYY-MM-DD');

  return (
    <Card>
      <CardContent>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
          <Stack direction="row" alignItems="center" gap={1}>
            <IconButton onClick={() => setCurrentMonth((m) => m.subtract(1, 'month'))}>
              {'<'}
            </IconButton>
            <Typography variant="h6" fontWeight={600}>
              {currentMonth.format('MMMM YYYY')}
            </Typography>
            <IconButton onClick={() => setCurrentMonth((m) => m.add(1, 'month'))}>
              {'>'}
            </IconButton>
          </Stack>
          <Button
            size="small"
            variant="text"
            onClick={() => setCurrentMonth(dayjs().startOf('month'))}
          >
            Today
          </Button>
        </Stack>

        {/* Day headers */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 0.5,
            mb: 1,
          }}
        >
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <Typography
              key={d}
              variant="caption"
              fontWeight={700}
              color="text.secondary"
              sx={{ textAlign: 'center', py: 0.5 }}
            >
              {d}
            </Typography>
          ))}
        </Box>

        {/* Calendar grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 0.5,
          }}
        >
          {days.map((day, idx) => {
            if (!day) {
              return <Box key={`empty-${idx}`} sx={{ minHeight: 100 }} />;
            }

            const dateStr = day.format('YYYY-MM-DD');
            const isToday = dateStr === todayStr;
            const posts = calendar[dateStr] ?? [];

            return (
              <Box
                key={dateStr}
                sx={{
                  minHeight: 100,
                  border: '1px solid',
                  borderColor: isToday ? 'primary.main' : 'divider',
                  borderRadius: 1,
                  p: 0.5,
                  bgcolor: isToday ? 'rgba(145, 85, 253, 0.05)' : 'transparent',
                }}
              >
                <Typography
                  variant="caption"
                  fontWeight={isToday ? 700 : 400}
                  color={isToday ? 'primary.main' : 'text.secondary'}
                  sx={{ display: 'block', mb: 0.5 }}
                >
                  {day.format('D')}
                </Typography>
                <Stack gap={0.3}>
                  {posts.slice(0, 3).map((post) => (
                    <Chip
                      key={post._id}
                      label={post.title}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: 10,
                        bgcolor: STATUS_COLORS[post.status] ?? '#9e9e9e',
                        color: 'white',
                        '& .MuiChip-label': { px: 0.5 },
                      }}
                    />
                  ))}
                  {posts.length > 3 && (
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
                      +{posts.length - 3} more
                    </Typography>
                  )}
                </Stack>
              </Box>
            );
          })}
        </Box>

        {/* Legend */}
        <Stack direction="row" gap={2} sx={{ mt: 2 }} flexWrap="wrap">
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <Stack key={status} direction="row" alignItems="center" gap={0.5}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: color }} />
              <Typography variant="caption" color="text.secondary">
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

ContentCalendar.acl = [ACL.CONTENT.READ];

export default ContentCalendar;
