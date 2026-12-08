#include <iostream>
typedef long long ll; const ll M=666013;
struct Mat{ ll a,b,c,d; };
Mat mul(Mat x,Mat y){ return {(x.a*y.a+x.b*y.c)%M,(x.a*y.b+x.b*y.d)%M,(x.c*y.a+x.d*y.c)%M,(x.c*y.b+x.d*y.d)%M}; }
int main(){ ll n; std::cin>>n; Mat r={1,0,0,1}, b={1,1,1,0}; while(n){ if(n&1) r=mul(r,b); b=mul(b,b); n>>=1; } std::cout<<r.b<<"\n"; }
