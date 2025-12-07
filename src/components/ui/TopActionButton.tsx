// src/components/ui/TopActionButton.tsx
import { Box, IconButton, Badge } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { useConfig } from "../../context/ConfigContext";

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
  onClick,
}: TopActionButtonProps) => {
  const { config } = useConfig();
  
  // Colores dinámicos desde la configuración
  const secondaryColor = config?.color_secundario || "#FFFFFF";
  const accentColor = config?.color_acento || "#cc0000";

  return (
    <Box position="relative">
      <IconButton
        aria-label={ariaLabel}
        variant="ghost"
        color="gray.600"
        fontSize={fontSize}
        onClick={onClick}
        _hover={{
          bg: "gray.100",
          transform: "scale(1.05)"
        }}
        transition="all 0.2s"
      >
        {children}
      </IconButton>
      {count !== undefined && count > 0 && (
        <Badge
          position="absolute"
          top="-1"
          right="-1"
          bg={accentColor}
          color={secondaryColor}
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