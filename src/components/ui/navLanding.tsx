import { Flex, Button, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  return (
    <Flex as="nav" px={4} py={2} bg="teal.600" color="white" justify="space-between" align="center">
      <Text fontWeight="bold" fontSize="xl">
        Mi LandingPage
      </Text>
      <Button colorScheme="whiteAlpha" onClick={() => navigate("/login")}>
        Login
      </Button>
    </Flex>
  );
}