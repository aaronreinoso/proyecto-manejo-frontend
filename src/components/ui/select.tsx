"use client";

import { Portal, Select, createListCollection } from "@chakra-ui/react";
import React, { useMemo } from "react";

/**
 * GenericSelect props:
 * - items: Array<{ label: string; value: string }> to populate the dropdown
 * - placeholder: text to show when no selection
 * - size, width, onChange: as needed
 */
interface GenericSelectProps {
  items: { label: string; value: string }[];
  placeholder?: string;
  size?: "xs" | "sm" | "md" | "lg";
  width?: string;
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  contentZIndex?: number | string;
  disabled?: boolean;
}

const GenericSelect: React.FC<GenericSelectProps> = ({
  items,
  placeholder = "Select an option",
  size = "md",
  width = "100%",
  label = "",
  onChange,
  value,
  contentZIndex = "popover",
  disabled,
}) => {
  console.log("🚀 ~ items:", items);
  // build list collection
  const collection = useMemo(() => createListCollection({ items }), [items]);

  return (
    <Select.Root
      collection={collection}
      size={size}
      width={width}
      onValueChange={
        onChange
          ? (details) => {
              const value = Array.isArray(details.value)
                ? details.value[0]
                : details.value;
              if (value !== undefined) onChange(value);
            }
          : undefined
      }
      value={value !== undefined ? [value] : undefined}
      disabled={disabled}
    >
      <Select.HiddenSelect />
      {label && <Select.Label color={"black"}>{label}</Select.Label>}
      <Select.Control>
        <Select.Trigger
          _dark={{
            bg: "white",
            color: "black",
            borderColor: "gray.300"
          }}
        >
          <Select.ValueText placeholder={placeholder} color={"black"} _dark={{ color: "black" }} />
        </Select.Trigger>
        <Select.IndicatorGroup>
          <Select.Indicator />
          <Select.ClearTrigger />
        </Select.IndicatorGroup>
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content
            zIndex={contentZIndex}
            _dark={{
              bg: "white",
              color: "black"
            }}
          >
            {collection.items.map((item) => (
              <Select.Item
                item={item}
                key={item.value}
                _dark={{
                  bg: "white",
                  color: "black",
                  _hover: {
                    bg: "#F8F9FA"
                  },
                  _selected: {
                    bg: "#F0F0F0",
                    color: "#800000"
                  }
                }}
              >
                {item.label}
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  );
};

export default GenericSelect;
