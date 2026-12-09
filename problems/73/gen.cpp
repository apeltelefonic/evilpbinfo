#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937 r(t*73);
if(t==1){printf("5\n3 1 2 5 2\n");return 0;}
if(t==2){printf("1\n7\n");return 0;}
int n=t<5?30:200000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==9)x=n-i;else if(t==8)x=i;else if(t<5)x=r()%10;else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}printf("\n");}
