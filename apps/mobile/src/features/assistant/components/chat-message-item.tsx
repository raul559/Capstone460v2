import { Image, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconTile } from '@/components/ui/icon-tile';
import { TextLink } from '@/components/ui/text-link';
import { FontSize, LineHeight, Radius, Shadows, Spacing, type ThemePalette } from '@/constants/theme';
import { ChatFeedbackButtons } from '@/features/assistant/components/chat-feedback-buttons';
import type { ChatMessage, Feedback } from '@/features/assistant/utils/chat-messages';
import { useTheme } from '@/hooks/use-theme';

const AVATAR_SIZE = 28;
const ATTACHED_IMAGE_WIDTH = 210;
const ATTACHED_IMAGE_HEIGHT = 165;
const BUBBLE_TAIL_RADIUS = 4;

type ChatMessageItemProps = {
  message: ChatMessage;
  onFeedback: (messageId: number, feedback: Feedback) => void;
  onRetry: (message: ChatMessage) => void;
};

export function ChatMessageItem({ message, onFeedback, onRetry }: ChatMessageItemProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const isUser = message.sender === 'user';
  // Only a real answer can be rated; "Thinking…" and failures are not answers.
  const isAnswer = !isUser && message.status === undefined;

  return (
    <View style={[styles.row, isUser && styles.userRow]}>
      {!isUser && <IconTile icon="scan" size={AVATAR_SIZE} />}

      <View style={[styles.group, isUser && styles.userGroup]}>
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          {message.imageUri && (
            <Image
              source={{ uri: message.imageUri }}
              style={styles.attachedImage}
              resizeMode="cover"
              accessibilityLabel="Uploaded skin image"
            />
          )}

          <ThemedText
            {...statusTextProps(message.status)}
            style={[styles.text, isUser && styles.userText]}
          >
            {message.text}
          </ThemedText>
        </View>

        {message.status === 'failed' ? (
          <TextLink label="Try again" onPress={() => onRetry(message)} />
        ) : null}

        {isAnswer && (
          <ChatFeedbackButtons
            selected={message.feedback}
            onSelect={(feedback) => onFeedback(message.id, feedback)}
          />
        )}
      </View>
    </View>
  );
}

/** "Thinking…" and failures read as status, in secondary text, announced politely. */
function statusTextProps(status: ChatMessage['status']) {
  if (status === undefined) return {};
  return { themeColor: 'textSecondary' as const, accessibilityLiveRegion: 'polite' as const };
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing.two,
    },
    userRow: {
      justifyContent: 'flex-end',
    },
    group: {
      maxWidth: '84%',
      gap: Spacing.two,
    },
    userGroup: {
      alignItems: 'flex-end',
    },
    bubble: {
      padding: Spacing.three - Spacing.one,
      borderRadius: Radius.card,
      gap: Spacing.two,
      boxShadow: Shadows.card,
    },
    assistantBubble: {
      backgroundColor: colors.backgroundElement,
      borderTopLeftRadius: BUBBLE_TAIL_RADIUS,
    },
    userBubble: {
      backgroundColor: colors.accent,
      borderTopRightRadius: BUBBLE_TAIL_RADIUS,
    },
    attachedImage: {
      width: ATTACHED_IMAGE_WIDTH,
      height: ATTACHED_IMAGE_HEIGHT,
      borderRadius: Radius.control,
      backgroundColor: colors.backgroundSelected,
    },
    text: {
      fontSize: FontSize.body,
      lineHeight: LineHeight.body,
      fontWeight: 'normal',
    },
    userText: {
      color: colors.onAccent,
    },
  });
}
