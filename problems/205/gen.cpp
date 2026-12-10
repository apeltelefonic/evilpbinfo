#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*383);
if(t==1){puts("5\n1 3 2 3 1");return 0;}
if(t==2){puts("1\n5");return 0;}
if(t==3){puts("4\n-1 -3 -7 -100");return 0;}
int n=t<5?50:200000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==5)x=1000000000-i;else if(t==6)x=i;else if(t==7)x=(long long)(r()%2000000001)-1000000000;else if(t==8)x=r()%10;else if(t==9)x=(long long)(r()%1001)-500;else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
