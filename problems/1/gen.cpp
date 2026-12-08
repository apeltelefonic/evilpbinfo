#include <cstdio>
#include <random>
#include <cstdlib>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*7919);
 if(t==1){puts("666 -660");return 0;}
 long long L = t<4?1000:(t<7?1000000000LL:2000000000LL);
 auto g=[&]{ return (long long)(r()%(2*L+1))-L; };
 long long a=g(),b=g();
 if(t==7){a=1500000000LL;b=1200000000LL;}
 if(t==8){a=2000000000LL-1;b=2000000000LL;}
 if(t==9){a=2000000000LL;b=2000000000LL;}
 if(t==10){a=-2000000000LL;b=-2000000000LL;}
 printf("%lld %lld\n",a,b); }
