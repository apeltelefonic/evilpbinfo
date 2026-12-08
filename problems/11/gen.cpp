#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*103);
 if(t==1){puts("6 6 8");return 0;}
 long long L = t<5?100:1000000000LL;
 long long n=r()%L+1,k=r()%L+1,p=r()%L+1;
 if(t==4){n=8;k=3;p=8;}               // exact
 if(t==9){n=1000000000;k=1000000000;p=1;}
 if(t==10){n=1000000000;k=1000000000;p=999999937;}
 printf("%lld %lld %lld\n",n,k,p); }
