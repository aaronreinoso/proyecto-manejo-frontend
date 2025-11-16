// src/components/ui/TopActionButton.tsx
import { Box, IconButton, Badge } from "@chakra-ui/react";
import type { ReactNode } from "react";

interface TopActionButtonProps {
  ariaLabel: string;
  children: ReactNode;
  count?: number;
  fontSize?: string;
  onClick?: () => void;
}

const TopActionButton = ({
  ariaLabel,
  children,
  count,
  fontSize = "lg",
  onClick,
}: TopActionButtonProps) => {
  return (
    <Box position="relative">
      <IconButton
        aria-label={ariaLabel}
        variant="ghost"
        color="gray.600"
        fontSize={fontSize}
        onClick={onClick}
      >
        {children}
      </IconButton>
      {count !== undefined && count > 0 && (
        <Badge
          position="absolute"
          top="-1"
          right="-1"
          bg="red.500"
          color="white"
          borderRadius="full"
          fontSize="xs"
          px={2}
        >
          {count}
        </Badge>
      )}
    </Box>
  );
};

export default TopActionButton;
