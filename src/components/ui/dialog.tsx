"use client";

import { Dialog, Portal, CloseButton, Box, Flex } from "@chakra-ui/react";
import type { ReactNode } from "react";

/**
 * GenericDialog props:
 * - isOpen: boolean to control visibility
 * - onClose: function to close the dialog
 * - title: dialog title text
 * - children: dialog body content
 * - footer?: ReactNode for footer actions (e.g. buttons)
 * - size?: modal size (e.g. sm, md, lg)
 */
interface GenericDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  sizeRoot?: "sm" | "md" | "lg" | "cover";
  size?: "sm" | "md" | "lg";
}

const GenericDialog: React.FC<GenericDialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  sizeRoot,
  size = "md",
}) => {
  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      size={sizeRoot}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            width={size === "sm" ? "300px" : size === "lg" ? "600px" : "400px"}
          >
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
              <Dialog.CloseTrigger asChild>
                <CloseButton size="sm" onClick={onClose} />
              </Dialog.CloseTrigger>
            </Dialog.Header>
            <Dialog.Body>
              <Box p={4}>{children}</Box>
            </Dialog.Body>
            {footer && (
              <Dialog.Footer>
                <Flex justify="flex-end" gap={2} p={4}>
                  {footer}
                </Flex>
              </Dialog.Footer>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default GenericDialog;
