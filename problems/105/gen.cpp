#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*105+31);
 if(t==1){puts("7 9\n1 2\n2 3\n3 1\n3 4\n4 5\n5 4\n6 5\n6 7\n7 6");return 0;}
 if(t==2){puts("1 0");return 0;}
 int n=t<=4?8:t<=6?1000:100000;int m=t<=4?10:t<=6?1500:200000;vector<pair<int,int>>e;
 if(t==10){for(int i=1;i<n;i++)e.push_back({i,i+1});e.push_back({n,1});}
 else if(t==9){for(int i=1;i<n;i++)e.push_back({i,i+1});}
 else if(t==8){for(int i=0;i<m;i++){int x=r()%n+1;int y=x+(int)(r()%7)-3;if(y<1||y>n)y=r()%n+1;e.push_back({x,y});}}
 else for(int i=0;i<m;i++)e.push_back({(int)(r()%n+1),(int)(r()%n+1)});
 printf("%d %d\n",n,(int)e.size());for(auto&p:e)printf("%d %d\n",p.first,p.second);}
