import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  const { isAuthorized } = useAuth();

  return (
    <div className="mx-auto max-w-md py-12">
      <Card className="text-center">
        <CardHeader>
          <p className="text-sm font-medium text-slate-500">404</p>
          <CardTitle className="text-2xl">Page Not Found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-600">
            The page you requested does not exist or may have been moved.
          </p>
          <Button asChild>
            <Link to={isAuthorized ? "/dashboard" : "/"}>
              {isAuthorized ? "Back to Dashboard" : "Back to Home"}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
