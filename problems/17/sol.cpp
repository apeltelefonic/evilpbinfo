#include <cstdio>
int main(){ int n; scanf("%d",&n); long long m1,m2; bool h1=false,h2=false;
 for(int i=0;i<n;i++){ long long x; scanf("%lld",&x);
   if(!h1||x>m1){ if(h1){m2=m1;h2=true;} m1=x; h1=true; }
   else if(x<m1 && (!h2||x>m2)){ m2=x; h2=true; } }
 if(h2) printf("%lld\n",m2); else puts("NU EXISTA"); }
