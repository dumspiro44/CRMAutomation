import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import Footer from "@/components/footer";
import HelpDialog from "@/components/help-dialog";
import logoImage from "@assets/582d39e3-202c-43b1-8c57-e1d14c326078_1763370494082.jfif";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-gray-50">
      <div className="absolute top-4 right-4">
        <HelpDialog />
      </div>
      <div className="flex-1 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-md overflow-hidden">
                <img 
                  src={logoImage} 
                  alt="Work Hours CRM Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="flex mb-4 gap-2 items-center justify-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <h1 className="text-2xl font-bold text-gray-900">404 Page Not Found</h1>
            </div>

            <p className="mt-4 text-sm text-gray-600 text-center">
              Did you forget to add the page to the router?
            </p>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
