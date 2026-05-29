import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, UserPlus, ArrowLeft, User, Mail, Phone, Building, Lock, Check, ShieldAlert } from 'lucide-react';
import affixLogo from '@/assets/affix-logo.png';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/discover', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Calculate password strength
  useEffect(() => {
    let score = 0;
    if (!password) {
      setPasswordStrength(0);
      return;
    }
    if (password.length >= 6) score += 20;
    if (password.length >= 10) score += 20;
    if (/[A-Z]/.test(password)) score += 20;
    if (/[0-9]/.test(password)) score += 20;
    if (/[^A-Za-z0-9]/.test(password)) score += 20;
    setPasswordStrength(score);
  }, [password]);

  const getStrengthColor = (score: number) => {
    if (score <= 40) return 'bg-destructive';
    if (score <= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthText = (score: number) => {
    if (score === 0) return '';
    if (score <= 40) return 'Weak';
    if (score <= 80) return 'Moderate';
    return 'Strong';
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Field Validation
    if (!fullName.trim()) {
      setError('Full Name is required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    const result = await signup(email, password, fullName, phone, company);

    if (!result.success) {
      setError(result.error || 'Signup failed');
      setIsLoading(false);
    } else {
      setSuccess(true);
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4 md:p-8">
        <Card className="w-full max-w-md shadow-brand border-primary/20 backdrop-blur-md bg-card/90">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center animate-bounce">
                <Check className="h-8 w-8 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <CardTitle className="text-2xl font-bold">Registration Successful!</CardTitle>
              <CardDescription className="text-base text-muted-foreground">
                Your account has been successfully created.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted p-4 rounded-xl space-y-2 text-sm">
              <p className="font-semibold flex items-center gap-1.5 text-foreground">
                <ShieldAlert className="h-4 w-4 text-primary" />
                Email Confirmation Needed
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We have sent a verification email to <strong className="text-foreground">{email}</strong>. Please check your inbox (and spam folder) and click the confirmation link to activate your account.
              </p>
            </div>

            <Button asChild className="w-full transition-all duration-300 hover:shadow-md">
              <Link to="/login" className="flex items-center justify-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Sign In
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 md:p-8 relative overflow-hidden">
      {/* Decorative background shapes for enhanced design aesthetics */}
      <div className="absolute top-[-10%] right-[-10%] w-[40rem] h-[40rem] rounded-full bg-primary/3 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-primary/3 blur-[80px] pointer-events-none" />

      <Card className="w-full max-w-lg shadow-medium border-border/40 backdrop-blur-md bg-card/90 transition-all duration-500 hover:shadow-brand relative z-10">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center py-4">
            <img src={affixLogo} alt="Affix Logo" className="h-32 w-auto object-contain animate-float" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text">
              Create an Affix Account
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Sign up to start discovering and managing influencers on Affix
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label htmlFor="signup-name" className="flex items-center gap-1.5">
                <User className="h-4 w-4 text-muted-foreground" />
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="signup-name"
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full transition-all duration-300 focus-visible:ring-primary focus-visible:border-primary"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="signup-email" className="flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="signup-email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full transition-all duration-300 focus-visible:ring-primary focus-visible:border-primary"
              />
            </div>

            {/* Phone & Company (Grid layout on medium screens) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="signup-phone" className="flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  Phone Number <span className="text-muted-foreground text-xs">(Optional)</span>
                </Label>
                <Input
                  id="signup-phone"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full transition-all duration-300 focus-visible:ring-primary focus-visible:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signup-company" className="flex items-center gap-1.5">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  Company Name <span className="text-muted-foreground text-xs">(Optional)</span>
                </Label>
                <Input
                  id="signup-company"
                  type="text"
                  placeholder="Acme Corp"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full transition-all duration-300 focus-visible:ring-primary focus-visible:border-primary"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="signup-password" className="flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-muted-foreground" />
                Password <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pr-10 transition-all duration-300 focus-visible:ring-primary focus-visible:border-primary"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                  )}
                </Button>
              </div>

              {/* Password Strength Meter */}
              {password && (
                <div className="space-y-1 mt-1.5 animate-fadeIn">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Password strength:</span>
                    <span className="font-medium text-foreground">{getStrengthText(passwordStrength)}</span>
                  </div>
                  <Progress 
                    value={passwordStrength} 
                    className="h-1.5 transition-all duration-500" 
                  />
                  <p className="text-[10px] text-muted-foreground leading-tight">
                    Must be at least 6 characters. Include uppercase letters, numbers, or symbols for greater security.
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <Label htmlFor="signup-confirm-password" className="flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-muted-foreground" />
                Confirm Password <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full pr-10 transition-all duration-300 focus-visible:ring-primary focus-visible:border-primary"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                  )}
                </Button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 flex items-start gap-2 animate-shake">
                <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="w-full mt-2 transition-all duration-300 py-6 hover:shadow-brand text-base flex items-center justify-center gap-2" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5" />
                  Sign Up
                </>
              )}
            </Button>
          </form>

          {/* Navigation back to login */}
          <div className="mt-6 pt-4 border-t border-border/40 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link 
              to="/login" 
              className="font-semibold text-primary underline-offset-4 hover:underline hover:text-primary-glow transition-all duration-300"
            >
              Sign In
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Signup;
