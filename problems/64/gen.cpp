#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937 r(t*31337);
if(t==1){printf("4\n12 120 89 0\n");return 0;}
if(t==2){printf("1\n1000000000\n");return 0;}
int n=t<5?50:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t<5)x=r()%200;else if(t<8)x=r()%100000;else x=r()%1000000001;printf("%lld ",x);}printf("\n");}
