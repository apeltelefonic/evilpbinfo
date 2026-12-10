#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*55);
if(t==1){puts("5\n1 2 3 4 5");return 0;}
if(t==2){puts("1\n-7");return 0;}
int n=t<5?20:1000000;printf("%d\n",n);
for(int i=1;i<=n;i++){long long x;if(t==9)x=i%2?-1000000000:1000000000;else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
