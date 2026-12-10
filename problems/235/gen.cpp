#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*557);
if(t==1){puts("5\n1 2\n1 3\n3 4\n3 5\n2 5");return 0;}
if(t==2){puts("1\n1 1");return 0;}
int n=t<5?10:100000;vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);vector<pair<int,int>>e;
for(int i=1;i<n;i++){int par=t==5?i-1:t==6?max(0,i-1-(int)(r()%3)):(int)(r()%i);e.push_back({p[i],p[par]});}shuffle(e.begin(),e.end(),r);
printf("%d\n",n);for(auto&x:e)printf("%d %d\n",x.first,x.second);int a=t==5?p[0]:p[r()%n],b=t==5?p[n-1]:p[r()%n];if(t==4)b=a;printf("%d %d\n",a,b);}
