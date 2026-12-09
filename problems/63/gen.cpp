#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937_64 r(t*7919);
if(t==1){printf("5\n123 99 909 18 990\n");return 0;}
if(t==2){printf("1\n0\n");return 0;}
if(t==3){printf("3\n1000000000000000000 999999999999999999 999999999999999999\n");return 0;}
int n=t<6?100:100000;printf("%d\n",n);
for(int i=0;i<n;i++){unsigned long long x=r();if(t<6)x%=1000;else if(t<9)x%=1000000000ULL;else x%=1000000000000000001ULL;printf("%llu ",x);}printf("\n");}
