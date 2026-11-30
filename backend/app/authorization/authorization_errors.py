class AuthorizationError(Exception):
    def __init__(self, message: str, policy_name: str = ""):
        self.message = message
        self.policy_name = policy_name
        super().__init__(message)
