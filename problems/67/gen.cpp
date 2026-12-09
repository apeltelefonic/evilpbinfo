#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937 r(t*555);
if(t==1){printf("3 -7 12 5 0\n");return 0;}
if(t==2){printf("0\n");return 0;}
if(t==3){printf("-1000000000 0\n");return 0;}
int n=t<6?20:100000;
for(int i=0;i<n;i++){long long x=(long long)(r()%(t<6?100:1000000000))+1;if(r()%2)x=-x;printf("%lld ",x);}printf("0\n");}
