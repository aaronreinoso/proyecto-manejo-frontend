// src/components/ui/TopActionButton.tsx
import { Box, IconButton, Badge } from "@chakra-ui/react";
import type { ReactNode } from "react";

interface TopActionButtonProps {
  ariaLabel: string;
  children: ReactNode;
  count?: number;
  fontSize?: string;
  size?: string;
  onClick?: () => void;
}

const TopActionButton = ({
  ariaLabel,
  children,
  count,
  fontSize = "lg",
  //size = "md",
  onClick,
}: TopActionButtonProps) => {
  return (
    <Box position="relative">
      <IconButton
        aria-label={ariaLabel}
        variant="ghost"
        color="gray.600"
        fontSize={fontSize}
        //size={size}
        onClick={onClick}
        _dark={{
          color: "#800000",
          bg: "white",
          borderRadius: "lg",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
          _hover: {
            bg: "#F8F9FA",
            transform: "scale(1.1)"
          }
        }}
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
