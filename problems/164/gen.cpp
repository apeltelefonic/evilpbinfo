#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*149);
if(t==1){puts("8\n1 2 4 3 6 8 10 5");return 0;}
if(t==2){puts("3\n-1 -2 -3");return 0;}
if(t==3){puts("4\n2 1 4 1");return 0;}
int n=t<6?50:1000000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==9)x=2*((long long)(r()%1000000001)-500000000);else{x=(long long)(r()%2000000001)-1000000000;if(r()%4)x=x/2*2;if(x==0&&t%2)x=1;}printf("%lld ",x);}puts("");}
