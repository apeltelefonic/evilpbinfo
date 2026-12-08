#include <cstdio>
#include <random>
#include <cstdlib>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*4242);
 if(t==1){puts("7\n5 -2 6 3 0 -7 8");return 0;}
 int n = t<4?15:100000; printf("%d\n",n); long long L = t<4?100:1000000000LL;
 for(int i=0;i<n;i++){ long long x = (long long)(r()%(2*L+1))-L; if(t==9) x = 2*(x/2); if(t==10) x = 2*(x/2)+1; printf("%lld%c",x,i+1==n?'\n':' '); } }
