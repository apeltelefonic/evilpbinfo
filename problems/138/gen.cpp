#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*17);
if(t==1){puts("6\n4 2 7 2 9 2");return 0;}
if(t==2){puts("1\n-1000000000");return 0;}
int n=t<5?30:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==5)x=42;else if(t<8)x=(long long)(r()%10);else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
